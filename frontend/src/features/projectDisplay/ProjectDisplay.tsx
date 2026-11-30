import React from 'react';
import ProjectInfo from './ProjectInfo';
import { Card, Col, Row, Image } from 'react-bootstrap';

export function ProjectDisplayCard({projectInfo}: Props) {
    const {name, description, imagePath, id} = projectInfo;

    return (
        <Card>
            <Card.Header>
                <Card.Title>{name}</Card.Title>
            </Card.Header>
            <Card.Body>
                {/* Most cards are below the fold, so they load as they're scrolled to */}
                <Card.Img variant="top" src={imagePath} loading="lazy" decoding="async"/>
            </Card.Body>
            <Card.Body>
                <Card.Text>{description}</Card.Text>
                {/* Cards are listed on the projects page, whose projects are below it */}
                <Card.Link href={`/projects/${id}`}>View</Card.Link>
            </Card.Body>
        </Card>
    );
}

export function ProjectDisplayFeatured({projectInfo, index = 0}: Props) {
    const { name, description, imagePath, id } = projectInfo;

    // The first featured card is near the top of the page, so its image loads right away
    let imageCol = (
        <Col>
            {index === 0
                ? <Card.Img src={imagePath} alt={name}/>
                : <Card.Img src={imagePath} alt={name} loading="lazy" decoding="async"/>}
        </Col>
    )
    
    let descCol = (
        <Col>
            <Card.Text>{description}</Card.Text>
            {/* The featured card is on the home page, so it links into the projects section */}
            <Card.Link href={`/projects/${id}`}>View</Card.Link>
        </Col>
    )

    return (
        <Card>
            <Card.Header>
                <Card.Title>{name}</Card.Title>
            </Card.Header>
            <Card.Body>
                <Row>
                    {descCol}
                    {imageCol}
                </Row>
            </Card.Body>
        </Card>
    );
}

interface Props {
    projectInfo: ProjectInfo,
    // Position in its list; only the featured card uses it (the first one loads its image eagerly)
    index?: number
}
